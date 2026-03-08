import { useState } from "react";
import { useEffect } from "react";
import { useTheme } from "../../App";
type AutoCarouselProps = {
  images: string[];
  interval?: number; // optional, defaults to 3000ms
};

const AutoCarousel = ({ images, interval = 3000 }: AutoCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const id = setInterval(() => {
      setCurrentIndex((prev) =>
        prev === images.length - 1 ? 0 : prev + 1
      );
    }, interval);

    return () => clearInterval(id);
  }, [images.length, interval]);

  return (
    <img
      src={images[currentIndex]}
      alt={`Slide ${currentIndex + 1}`}
      style={{ width: "100%", height: "300px", objectFit: "cover" }}   
    />
  );
};
export default AutoCarousel;