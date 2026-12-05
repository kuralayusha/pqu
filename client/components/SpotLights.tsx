export default function SpotLights({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute w-96 h-96 rounded-full opacity-60 animate-spotlight-1"
          style={{
            background:
              "radial-gradient(circle, rgba(236, 72, 153, 0.9) 0%, rgba(236, 72, 153, 0.6) 25%, rgba(236, 72, 153, 0.3) 50%, transparent 80%)",
            filter: "blur(15px)",
            top: "5%",
            left: "-15%",
          }}
        />

        <div
          className="absolute w-80 h-80 rounded-full opacity-70 animate-spotlight-2"
          style={{
            background:
              "radial-gradient(circle, rgba(147, 51, 234, 0.8) 0%, rgba(147, 51, 234, 0.5) 30%, rgba(147, 51, 234, 0.2) 60%, transparent 85%)",
            filter: "blur(20px)",
            top: "15%",
            right: "-10%",
          }}
        />

        <div
          className="absolute w-88 h-88 rounded-full opacity-65 animate-spotlight-3"
          style={{
            background:
              "radial-gradient(circle, rgba(34, 197, 94, 0.9) 0%, rgba(34, 197, 94, 0.6) 20%, rgba(34, 197, 94, 0.3) 45%, transparent 75%)",
            filter: "blur(18px)",
            bottom: "10%",
            left: "5%",
          }}
        />

        <div
          className="absolute w-72 h-72 rounded-full opacity-75 animate-spotlight-4"
          style={{
            background:
              "radial-gradient(circle, rgba(239, 68, 68, 0.8) 0%, rgba(239, 68, 68, 0.6) 25%, rgba(239, 68, 68, 0.3) 55%, transparent 80%)",
            filter: "blur(25px)",
            bottom: "20%",
            right: "0%",
          }}
        />

        <div
          className="absolute w-64 h-64 rounded-full opacity-80 animate-spotlight-5"
          style={{
            background:
              "radial-gradient(circle, rgba(6, 182, 212, 0.9) 0%, rgba(6, 182, 212, 0.7) 20%, rgba(6, 182, 212, 0.4) 40%, transparent 70%)",
            filter: "blur(22px)",
            top: "45%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />

        <div
          className="absolute w-56 h-56 rounded-full opacity-85 animate-spotlight-6"
          style={{
            background:
              "radial-gradient(circle, rgba(251, 191, 36, 0.9) 0%, rgba(251, 191, 36, 0.7) 15%, rgba(251, 191, 36, 0.4) 35%, transparent 65%)",
            filter: "blur(16px)",
            top: "65%",
            left: "15%",
          }}
        />

        <div
          className="absolute w-68 h-68 rounded-full opacity-70 animate-spotlight-7"
          style={{
            background:
              "radial-gradient(circle, rgba(249, 115, 22, 0.8) 0%, rgba(249, 115, 22, 0.6) 25%, rgba(249, 115, 22, 0.3) 50%, transparent 75%)",
            filter: "blur(20px)",
            top: "30%",
            right: "10%",
          }}
        />

        <div
          className="absolute w-60 h-60 rounded-full opacity-75 animate-spotlight-8"
          style={{
            background:
              "radial-gradient(circle, rgba(20, 184, 166, 0.9) 0%, rgba(20, 184, 166, 0.7) 20%, rgba(20, 184, 166, 0.4) 40%, transparent 70%)",
            filter: "blur(18px)",
            bottom: "35%",
            left: "25%",
          }}
        />
      </div>
    </>
  );
}
