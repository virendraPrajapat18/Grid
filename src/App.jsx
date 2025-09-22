import React, { useState, useEffect, useRef } from "react";

const App = () => {
  const [gridWidth] = useState(20);
  const [gridHeight] = useState(15);
  const [wavePosition, setWavePosition] = useState(0);
  const [currentColor, setCurrentColor] = useState("#008000");
  const [nextColor, setNextColor] = useState("#008080");
  const [paletteTransitionFactor, setPaletteTransitionFactor] = useState(0);
  const directionRef = useRef("right");
  const animationFrameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const colorTimeRef = useRef(0);
  const [squareSize, setSquareSize] = useState(20); // State for dynamic square size

  // Helper function to interpolate between two colors
  const interpolateColor = (color1, color2, factor) => {
    const hexToRgb = (hex) => hex.match(/\w\w/g).map((x) => parseInt(x, 16));
    const rgbToHex = (r, g, b) =>
      "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");

    const [r1, g1, b1] = hexToRgb(color1);
    const [r2, g2, b2] = hexToRgb(color2);

    const r = Math.round(r1 + (r2 - r1) * factor);
    const g = Math.round(g1 + (g2 - g1) * factor);
    const b = Math.round(b1 + (b2 - b1) * factor);

    return rgbToHex(r, g, b);
  };

  const colorPalettes = [
    "#008000", // गहरा हरा
    "#008080", // गहरा सियान
    "#000080", // गहरा नीला
    "#808000", // गहरा पीला
  ];

  // Recalculate grid dimensions on window resize
  useEffect(() => {
    const handleResize = () => {
      // Calculate the size of each square to fit the screen while maintaining a 15x20 grid
      const newSquareSize = Math.min(
        window.innerWidth / gridWidth,
        window.innerHeight / gridHeight
      );
      setSquareSize(newSquareSize);
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // आयाम सेट करने के लिए प्रारंभिक कॉल
    return () => window.removeEventListener("resize", handleResize);
  }, [gridWidth, gridHeight]);

  useEffect(() => {
    const animate = (timestamp) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const deltaTime = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // Update wave position
      const waveSpeed = 0.1; // गति 0.1 तक कम की गई
      setWavePosition((prevPosition) => {
        let newPosition = prevPosition;
        if (directionRef.current === "right") {
          if (prevPosition >= gridWidth - 1) {
            // दोनों तरफ़ बाउंड्री तक जाने के लिए अपडेट किया गया
            directionRef.current = "left";
            newPosition = prevPosition - waveSpeed;
          } else {
            newPosition = prevPosition + waveSpeed;
          }
        } else {
          if (prevPosition <= 0) {
            directionRef.current = "right";
            newPosition = prevPosition + waveSpeed;
          } else {
            newPosition = prevPosition - waveSpeed;
          }
        }
        return newPosition;
      });

      // Update color palette transition
      if (!colorTimeRef.current) colorTimeRef.current = timestamp;
      const colorDeltaTime = timestamp - colorTimeRef.current;
      const colorTransitionDuration = 20000; // 20 सेकंड
      setPaletteTransitionFactor(
        Math.min(1, colorDeltaTime / colorTransitionDuration)
      );

      if (colorDeltaTime >= colorTransitionDuration) {
        colorTimeRef.current = timestamp;
        const newIndex =
          (colorPalettes.indexOf(nextColor) + 1) % colorPalettes.length;
        setCurrentColor(nextColor);
        setNextColor(colorPalettes[newIndex]);
        setPaletteTransitionFactor(0);
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [gridWidth, gridHeight, nextColor, colorPalettes]);

  const getColor = (colIndex, rowIndex) => {
    const waveLength = 6;
    const distanceToWave = Math.abs(colIndex - wavePosition);

    if (
      colIndex >= Math.floor(wavePosition) &&
      colIndex < Math.ceil(wavePosition) + waveLength
    ) {
      const interpolatedColor = interpolateColor(
        currentColor,
        nextColor,
        paletteTransitionFactor
      );
      return interpolatedColor;
    } else {
      return "#000000";
    }
  };

  return (
    <div className="bg-white flex items-center justify-center min-h-screen  p-0 m-0">
      <div className="bg-black flex flex-col gap-1 items-center justify-center ">
        {Array.from({ length: gridHeight }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex gap-1">
            {Array.from({ length: gridWidth }).map((_, colIndex) => (
              <div
                key={colIndex}
                className="rounded-sm"
                style={{
                  backgroundColor: getColor(colIndex, rowIndex),
                  width: squareSize + "px",
                  height: squareSize + "px",
                }}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
