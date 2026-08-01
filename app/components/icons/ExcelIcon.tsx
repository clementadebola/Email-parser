const ExcelIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14.25 2H6A2 2 0 0 0 4 4v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.75L14.25 2z"
      fill="#107C41"
    />
    <path
      d="M14 2v6h6L14 2z"
      fill="#fff"
      opacity="0.3"
    />
    <path
      d="M9.5 11l1.5 2.25L12.5 11h1.8l-2.4 3.5 2.5 4h-1.8l-1.6-2.5-1.6 2.5H7.6l2.5-4-2.4-3.5h1.8z"
      fill="#fff"
    />
  </svg>
);

export default ExcelIcon;