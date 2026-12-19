const SectionBar = ({
  className,
  title,
  description,
}: {
  className?: string;
  title: string;
  description: string;
}) => {
  return (
    <div className={`${className}`}>
      <h2 className=""> {title} </h2>
      <p className="mt-1"> {description}</p>
    </div>
  );
};

export default SectionBar;
