import { beforeEach, describe, expect, it, vi } from "vitest";

const { findMock, connectDBMock } = vi.hoisted(() => ({
  findMock: vi.fn(),
  connectDBMock: vi.fn(),
}));

vi.mock("@/models/Product", () => ({ default: { find: findMock } }));
vi.mock("@/utils/connectDB", () => ({ default: connectDBMock }));

import Product from "@/models/Product";
import { GET } from "@/app/api/search/route";

const productModel = vi.mocked(Product);

beforeEach(() => {
  vi.clearAllMocks();
});

function request(search: string) {
  return new Request(
    `http://localhost/api/search?search=${encodeURIComponent(search)}`,
  );
}

describe("product search route", () => {
  it("returns an empty result without querying for a blank search", async () => {
    const response = await GET(request("   "));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ products: [] });
    expect(productModel.find).not.toHaveBeenCalled();
  });

  it("rejects search terms longer than the allowed limit", async () => {
    const response = await GET(request("a".repeat(101)));

    expect(response.status).toBe(400);
    expect(productModel.find).not.toHaveBeenCalled();
  });

  it("escapes regex input and caps results at ten", async () => {
    const leanMock = vi.fn().mockResolvedValue([]);
    const limitMock = vi.fn().mockReturnValue({ lean: leanMock });
    const selectMock = vi.fn().mockReturnValue({ limit: limitMock });
    productModel.find.mockReturnValue({ select: selectMock } as never);

    const response = await GET(request(" .*+? "));

    expect(response.status).toBe(200);
    expect(productModel.find).toHaveBeenCalledWith({
      name: { $regex: "\\.\\*\\+\\?", $options: "i" },
      isActive: true,
    });
    expect(limitMock).toHaveBeenCalledWith(10);
    expect(leanMock).toHaveBeenCalledOnce();
  });
});
