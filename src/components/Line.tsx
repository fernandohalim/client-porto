// Link text with a thin line that draws itself under it on hover. The words stay put.
export default function Line({ children }: { children: React.ReactNode }) {
  return <span className="underdraw">{children}</span>;
}
