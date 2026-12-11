import { beforeEach, describe, expect, it, vi } from "vitest";

const { sessionMock } = vi.hoisted(() => ({ sessionMock: vi.fn() }));
const { enqueueRepairMock, rebuildStatsMock } = vi.hoisted(() => ({
  enqueueRepairMock: vi.fn(),
  rebuildStatsMock: vi.fn(),
}));

vi.mock("@/utils/connectDB", () => ({ default: vi.fn() }));
vi.mock("next-auth", () => ({ getServerSession: sessionMock }));
vi.mock("@/app/api/auth/[...nextauth]/route", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/utils/errorHelpers", () => ({
  isMongoDuplicateError: vi.fn(() => false),
}));
vi.mock("@/utils/createNotification", () => ({ createNotification: vi.fn() }));
vi.mock("@/utils/reviewStats", () => ({
  enqueueReviewStatsRepair: enqueueRepairMock,
  rebuildReviewStats: rebuildStatsMock,
}));
vi.mock("@/models/Review", () => ({
  default: { create: vi.fn(), aggregate: vi.fn() },
}));
vi.mock("@/models/Product", () => ({
  default: { exists: vi.fn() },
}));
vi.mock("@/models/User", () => ({
  default: {
    find: vi.fn(() => ({
      select: vi.fn(() => ({ lean: vi.fn().mockResolvedValue([]) })),
    })),
  },
}));

import Review from "@/models/Review";
import Product from "@/models/Product";
import { submitReview } from "@/actions/reviewActions";

const reviewModel = vi.mocked(Review);
const productModel = vi.mocked(Product);
const validProductId = "507f1f77bcf86cd799439011";
const userId = "507f191e810c19729de860ea";

beforeEach(() => {
  vi.clearAllMocks();
  sessionMock.mockResolvedValue({ user: { id: userId } });
  productModel.exists.mockResolvedValue({ _id: validProductId } as never);
  reviewModel.create.mockResolvedValue({} as never);
  rebuildStatsMock.mockResolvedValue(undefined);
  enqueueRepairMock.mockResolvedValue(undefined);
});

describe("submitReview validation", () => {
  it("rejects non-integer ratings before database writes", async () => {
    const result = await submitReview(validProductId, userId, 4.5, "ok");

    expect(result.success).toBe(false);
    expect(productModel.exists).not.toHaveBeenCalled();
    expect(reviewModel.create).not.toHaveBeenCalled();
  });

  it("rejects malformed product ids before constructing database queries", async () => {
    const result = await submitReview("not-an-object-id", userId, 5, "ok");

    expect(result.success).toBe(false);
    expect(productModel.exists).not.toHaveBeenCalled();
    expect(reviewModel.create).not.toHaveBeenCalled();
  });

  it("rejects missing or inactive products", async () => {
    productModel.exists.mockResolvedValue(null);

    const result = await submitReview(validProductId, userId, 5, "ok");

    expect(result.success).toBe(false);
    expect(reviewModel.create).not.toHaveBeenCalled();
  });

  it("stores a trimmed comment for an active product", async () => {
    const result = await submitReview(validProductId, userId, 5, "  عالی  ");

    expect(result.success).toBe(true);
    expect(productModel.exists).toHaveBeenCalledWith({
      _id: validProductId,
      isActive: true,
    });
    expect(reviewModel.create).toHaveBeenCalledWith({
      product: validProductId,
      user: userId,
      rating: 5,
      comment: "عالی",
    });
  });

  it("returns success and queues repair when rating stats rebuild fails", async () => {
    rebuildStatsMock.mockRejectedValueOnce(new Error("database unavailable"));

    const result = await submitReview(validProductId, userId, 5, "ok");

    expect(result.success).toBe(true);
    expect(enqueueRepairMock).toHaveBeenCalledWith(validProductId);
  });

  it("still returns success when rebuild and repair queue both fail", async () => {
    rebuildStatsMock.mockRejectedValueOnce(new Error("database unavailable"));
    enqueueRepairMock.mockRejectedValueOnce(new Error("database unavailable"));

    const result = await submitReview(validProductId, userId, 5, "ok");

    expect(result.success).toBe(true);
    expect(reviewModel.create).toHaveBeenCalledOnce();
  });
});
