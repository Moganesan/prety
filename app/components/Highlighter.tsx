function Highlighter({ text }: { text: string }) {
    return (
      <div className="flex gap-3 items-center justify-center text-sm">
        <div className="h-[2px] bg-linear-to-r from-transparent to-gray-300 rounded-4xl w-36"></div>
        <div className="highligther">{text}</div>
        <div className="h-[2px]  bg-linear-to-l from-transparent to-gray-300 rounded-4xl w-36"></div>
      </div>
    );
  }
  
  export default Highlighter;
  