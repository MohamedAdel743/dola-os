import React from 'react';

export const AnimatedBackground: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060911]">
      {/* Subtle Aurora Mesh Orbs */}
      <div
        className="animate-aurora-1 absolute -top-40 -left-24 h-[520px] w-[520px] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, var(--accent-primary) 0%, transparent 70%)' }}
      />
      <div
        className="animate-aurora-2 absolute top-1/3 -right-32 h-[560px] w-[560px] rounded-full opacity-18 blur-[130px]"
        style={{ background: 'radial-gradient(circle, var(--accent-secondary) 0%, transparent 70%)' }}
      />
      <div
        className="animate-aurora-3 absolute -bottom-48 left-1/3 h-[500px] w-[500px] rounded-full opacity-14 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
      />

      {/* Matrix dot grid overlay */}
      <div className="bg-cyber-grid absolute inset-0 opacity-70" />

      {/* Top edge ambient glow */}
      <div
        className="absolute inset-x-0 top-0 h-px opacity-50"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--accent-primary) 50%, transparent 100%)',
        }}
      />
    </div>
  );
};
