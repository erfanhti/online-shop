import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/utils/connectDB";
import Wallet from "@/models/Wallet";
import WalletTransaction from "@/models/WalletTransaction";
import ErrorPage from "@/components/templates/ErrorPage";
import WalletPage from "@/components/templates/userPanelPages/WalletPage";
import { connection } from "next/server";

const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));

export default async function Wallet_Page() {
  await connection();
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  try {
    await connectDB();

    if (!userId) throw new Error("لطفا ابتدا وارد شوید");

    const [wallet, transactions, total] = await Promise.all([
      Wallet.findOne({ userId }).lean(),
      WalletTransaction.find({ userId, status: "completed" })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      WalletTransaction.countDocuments({ userId, status: "completed" }),
    ]);

    return (
      <WalletPage
        initialBalance={wallet?.balance ?? 0}
        initialTransactions={serialize(transactions)}
        totalPages={Math.ceil(total / 10)}
        total={total}
      />
    );
  } catch (error) {
    console.error("Wallet Page error:", error);
    return <ErrorPage error="خطا در بارگذاری کیف پول" />;
  }
}
