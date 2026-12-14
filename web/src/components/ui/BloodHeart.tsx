type BloodHeartProps = {
  size?: number | string;
  className?: string;
};

const BloodHeart = ({ size = 18, className = '' }: BloodHeartProps) => {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={`blood-heart mt-1 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="blood-heart-clip">
          <path d="M24 42 C20 38 5 28 5 17 C5 9 11 5 18 5 C21 5 23 7 24 11 C26 7 29 5 32 5 C39 5 43 10 43 17 C43 28 28 38 24 42Z" />
        </clipPath>
      </defs>

      <path
        d="M24 42 C20 38 5 28 5 17 C5 9 11 5 18 5 C21 5 23 7 24 11 C26 7 29 5 32 5 C39 5 43 10 43 17 C43 28 28 38 24 42Z"
        fill="#fff"
        stroke="currentColor"
        strokeWidth="2.5"
      />

      <g clipPath="url(#blood-heart-clip)">
        <rect
          className="blood-fill"
          x="4"
          y="42"
          width="40"
          height="38"
          fill="#ef334b"
        />
      </g>

      <path
        className="blood-drop"
        d="M24 2 C22 6 19 9 19 12 A5 5 0 0 0 29 12 C29 9 26 6 24 2Z"
        fill="#ff5268"
      />

      <path
        d="M24 42 C20 38 5 28 5 17 C5 9 11 5 18 5 C21 5 23 7 24 11 C26 7 29 5 32 5 C39 5 43 10 43 17 C43 28 28 38 24 42Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        className="heart-pulse"
      />
    </svg>
  );
};

export default BloodHeart;
