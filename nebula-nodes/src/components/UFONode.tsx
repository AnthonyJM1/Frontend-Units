type UfoNodeProps = {
  value: number;
  isHead: boolean;
  isTail: boolean;
  isCurrent: boolean;
  prev: string | null;
  next: string | null;
  alienSide: "left" | "right" | null;
  isInspectingValue: boolean;
};

export default function UfoNode({
  value,
  isHead,
  isTail,
  isCurrent,
  prev,
  next,
  alienSide,
  isInspectingValue,
}: UfoNodeProps) {

const alienStyle = {
  position: "absolute" as const,
  top: "-14px",
  left: "50%",
  transform: "translateX(-50%)",
  fontSize: "14px",
  zIndex: 5,
  color: "#42864e",
};

const bodyStyle = {
  width: "110px",
  height: "55px",
  background: isInspectingValue
    ? "#22c55e"
    : isCurrent
    ? "#9333ea"
    : "#3b475c",
  borderRadius: "50%",
  border: "3px solid white",
  boxShadow: isInspectingValue
    ? "0 0 16px #86efac"
    : isCurrent
    ? "0 0 12px #c084fc"
    : "0 0 4px rgba(255,255,255,0.25)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "white",
  fontWeight: "bold" as const,
  zIndex: 2,
};

{isCurrent && (
    <div
        style={{
            position: "absolute",
            top: "50px",
            width: "36px",
            height: "70px",
            background: "linear-gradient(to bottom, rgba(34,211,238,0.35), rgba(34,211,238,0.05), transparent)",
            clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)",
            zIndex: 0,
        }} 
    />
)}  

  const tractorBeamStyle = {
    width: "55px",
    height: "22px",
    background: "#8af475",
    borderRadius: "50% 50% 0 0",
    border: "2px solid white",
    marginTop: "-6px",
    zIndex: 1,
  };

  const lightStyle = {
    position: "absolute" as const,
    top: "25px",
    width: "14px",
    height: "14px",
    background: "#fffffd",
    borderRadius: "50%",
    boxShadow: "0 0 12px #fffffd",
    zIndex: 3,
  };

const antennaContainer = {
  position: "absolute" as const,
  top: "-20px",
  left: "50%",
  transform: "translateX(-50%)",
  width: "20px",
  height: "40px",
};

const antennaBase = {
  position: "absolute" as const,
  bottom: "0px",
  width: "20px",
  height: "6px",
  background: "#8c8dc7",
  borderRadius: "4px",
};

const antennaPole = {
  position: "absolute" as const,
  bottom: "6px",
  left: "50%",
  transform: "translateX(-50%)",
  width: "4px",
  height: "20px",
  background: "#c8cdc7",
};

const antennaTop = {
  position: "absolute" as const,
  bottom: "26px",
  left: "50%",
  transform: "translateX(-50%)",
  width: "10px",
  height: "10px",
  background: isCurrent ? "#22d3ee" : "#c8cdc7",
  borderRadius: "50%",
  boxShadow: isCurrent ? "0 0 10px #22d3ee" : "none",
};


  return (
  <div
    style={{
      position: "relative",
      width: "150px",
      minHeight: "180px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
      animation: `float ${2 + (value % 3)}s ease-in-out infinite`,
      animationDelay: `-${value * 0.1}s`,
    }}
  >
    {/* left headlight */}
    <div style={{ ...lightStyle, left: "35px" }}>
      {alienSide === "left" && (
        <div style={{ ...alienStyle, marginTop: "10px" }}>👽</div>
      )}
    </div>

    {/* right headlight */}
    <div style={{ ...lightStyle, right: "35px" }}>
      {alienSide === "right" && (
        <div style={{ ...alienStyle, marginTop: "10px" }}>👽</div>
      )}
    </div>

    {/* beam behind current UFO */}
    {isCurrent && (
      <div
        style={{
          position: "absolute",
          top: "50px",
          width: "36px",
          height: "70px",
          background:
            "linear-gradient(to bottom, rgba(34,211,238,0.35), rgba(34,211,238,0.05), transparent)",
          clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)",
          zIndex: 0,
        }}
      />
    )}

    {/* UFO body */}
    <div style={bodyStyle}>{value}</div>

    {/* tractor beam */}
    {isCurrent && <div style={tractorBeamStyle} />}

    {/* prev/next text */}
    <div style={{ marginTop: "14px", fontSize: "12px", color: "white" }}>
      ← {prev ?? "null"} | → {next ?? "null"}
    </div>

    {isHead && (
      <div style={{ marginTop: "10px", color: "gold", fontWeight: "bold" }}>
        HEAD
      </div>
    )}

    {isTail && (
      <div style={{ marginTop: "10px", color: "#22d3ee", fontWeight: "bold" }}>
        TAIL
      </div>
    )}

    <div style={antennaContainer}>
      <div style={antennaBase} />
      <div style={antennaPole} />
      <div style={antennaTop} />
    </div>
  </div>
);
}
