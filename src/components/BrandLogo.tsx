export function BrandLogo({
  className = 'w-8 h-8',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="40"
        height="40"
        rx="10"
        fill={inverted ? '#ECFDF5' : '#064E3B'}
      />
      <path
        d="M17.5 11.5C17.5 10.6716 18.1716 10 19 10H21C21.8284 10 22.5 10.6716 22.5 11.5V17.5H28.5C29.3284 17.5 30 18.1716 30 19V21C30 21.8284 29.3284 22.5 28.5 22.5H22.5V28.5C22.5 29.3284 21.8284 30 21 30H19C18.1716 30 17.5 29.3284 17.5 28.5V22.5H11.5C10.6716 22.5 10 21.8284 10 21V19C10 18.1716 10.6716 17.5 11.5 17.5H17.5V11.5Z"
        fill={inverted ? '#064E3B' : '#FFFFFF'}
      />
      <path
        d="M12 31.5C14.8 33.2 17.3 34 20 34C22.7 34 25.2 33.2 28 31.5"
        stroke={inverted ? '#0D7A5C' : '#6EE7B7'}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
