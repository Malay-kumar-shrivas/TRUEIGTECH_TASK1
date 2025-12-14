import TopBar from './TopBar';

export default function Shell({ children }) {
  return (
    <div className="container">
      <TopBar />
      {children}
    </div>
  );
}
