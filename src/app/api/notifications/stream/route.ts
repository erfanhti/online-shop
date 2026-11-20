import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { subscribeToNotifications } from "@/utils/notificationBus";
import {
  getUpstashRedisConfig,
  getUpstashSubscribeUrl,
} from "@/utils/upstashNotifications";

export const maxDuration = 300;

function streamLocalNotifications(request: Request, userId: string): Response {
  const encoder = new TextEncoder();
  let unsubscribe: () => void = () => undefined;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(`event: ready\ndata: ${JSON.stringify({ connected: true })}\n\n`));
      unsubscribe = subscribeToNotifications(userId, (event) => {
        controller.enqueue(encoder.encode(`event: notification\ndata: ${JSON.stringify(event)}\n\n`));
      });
      request.signal.addEventListener("abort", () => { unsubscribe(); controller.close(); }, { once: true });
    },
    cancel() { unsubscribe(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" } });
}

function streamUpstashNotifications(request: Request, userId: string): Response {
  const config = getUpstashRedisConfig();
  const url = getUpstashSubscribeUrl(userId);
  if (!config || !url) return Response.json({ error: "Realtime notifications are not configured" }, { status: 503 });

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enqueue = (value: string): void => {
        if (!cancelled && !request.signal.aborted) controller.enqueue(encoder.encode(value));
      };
      try {
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${config.restToken}`, Accept: "text/event-stream" },
          cache: "no-store",
          signal: request.signal,
        });
        if (!response.ok || !response.body) throw new Error(`Upstash subscribe failed with status ${response.status}`);
        reader = response.body.getReader();
        enqueue(`event: ready\ndata: ${JSON.stringify({ connected: true })}\n\n`);
        let buffer = "";
        while (!cancelled && !request.signal.aborted) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split(/\r?\n\r?\n/);
          buffer = frames.pop() ?? "";
          for (const frame of frames) {
            const data = frame.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n");
            if (!data.startsWith("message,")) continue;
            const secondComma = data.indexOf(",", data.indexOf(",") + 1);
            if (secondComma < 0) continue;
            try {
              const event: unknown = JSON.parse(data.slice(secondComma + 1));
              if (typeof event === "object" && event !== null && "recipientId" in event && event.recipientId === userId) {
                enqueue(`event: notification\ndata: ${JSON.stringify(event)}\n\n`);
              }
            } catch {
              console.error("Received an invalid notification event from Upstash");
            }
          }
        }
      } catch (error) {
        if (!request.signal.aborted && !cancelled) {
          console.error("Upstash notification stream failed:", error);
          controller.error(error);
        }
      } finally {
        await reader?.cancel().catch(() => undefined);
        if (!cancelled && !request.signal.aborted) controller.close();
      }
    },
    async cancel() { cancelled = true; await reader?.cancel().catch(() => undefined); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" } });
}

export async function GET(request: Request): Promise<Response> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return new Response("Unauthorized", { status: 401 });
  if (!/^[a-f\d]{24}$/i.test(userId)) return new Response("Unauthorized", { status: 401 });

  if (getUpstashRedisConfig()) return streamUpstashNotifications(request, userId);
  if (process.env.NODE_ENV === "production") return Response.json({ error: "Realtime notifications are not configured" }, { status: 503 });
  return streamLocalNotifications(request, userId);
}
