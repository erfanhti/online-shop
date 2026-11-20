import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { getNotificationFilter } from "@/utils/notificationFilters";

describe("getNotificationFilter", () => {
  it("keeps payment confirmations visible to regular users", () => {
    const userId = new mongoose.Types.ObjectId().toString();
    const filter = getNotificationFilter({ id: userId, role: "USER" });

    expect(filter.recipientId).toEqual(new mongoose.Types.ObjectId(userId));
    expect(filter.type).toEqual({ $nin: ["new_order", "new_review"] });
  });

  it("does not hide admin notification types from administrators", () => {
    const filter = getNotificationFilter({
      id: new mongoose.Types.ObjectId().toString(),
      role: "ADMIN",
    });

    expect(filter.type).toBeUndefined();
  });
});
