import "./style.css";
import { connection } from "next/server";
import { privateMode } from "./access";
import Install, { DirectMode } from "./Install";
export const viewport = { themeColor: "#5032ba" };
export const metadata = {
  icons: { apple: "/icon-180.png" },
  appleWebApp: { capable: true },
  title: "UtaNumber · 일본 노래방 검색",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  return (
    <html lang="ko">
      <body>
        <DirectMode
          enabled={privateMode() && process.env.UTA_ALLOW_LIVE !== "1"}
        >
          {children}
        </DirectMode>
        <footer>
          <Install />
        </footer>
      </body>
    </html>
  );
}
