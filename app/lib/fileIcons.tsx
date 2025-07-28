import { MdInsertDriveFile, MdImage, MdSettings } from "react-icons/md";
import { FaJs, FaCss3Alt, FaHtml5, FaReact, FaMarkdown } from "react-icons/fa";
import React from "react";

export function getFileIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "js":
    case "jsx":
      return <FaJs className="h-4 w-4 text-yellow-400" />;
    case "ts":
    case "tsx":
      return <FaReact className="h-4 w-4 text-blue-400" />;
    case "css":
      return <FaCss3Alt className="h-4 w-4 text-blue-500" />;
    case "html":
      return <FaHtml5 className="h-4 w-4 text-orange-500" />;
    case "json":
      return <MdSettings className="h-4 w-4 text-yellow-500" />;
    case "md":
      return <FaMarkdown className="h-4 w-4 text-gray-400" />;
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "svg":
      return <MdImage className="h-4 w-4 text-green-400" />;
    default:
      return <MdInsertDriveFile className="h-4 w-4 text-gray-400" />;
  }
}

// Utility function to set cursor position at the end of input
export function setCursorToEnd(inputElement: HTMLInputElement) {
  if (inputElement) {
    const length = inputElement.value.length;
    inputElement.setSelectionRange(length, length);
    inputElement.focus();
  }
}
