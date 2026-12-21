import "./style.css";
export const metadata = { title: "UtaNumber · 일본 노래방 검색" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
