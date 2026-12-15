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
      <h2 className="text-[32px] capitalize"> {title} </h2>
      <p className="mt-1 capitalize"> {description}</p>
    </div>
  );
};

export default SectionBar;
