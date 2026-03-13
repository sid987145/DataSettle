import React from "react";
import logoLight from "../../assets/scale-light.svg";
import logoDark from "../../assets/scale-dark.svg";
import toggleLight from "../../assets/toggle-light.svg";
import toggleDark from "../../assets/toggle-dark.svg";

const Header = ({ theme = "light", onToggleTheme }) => {
  const logo = theme === "dark" ? logoDark : logoLight;

  return (
    <header className="flex items-center justify-between px-1 pt-4 pb-2">
      <div className="flex items-center gap-3">
        
        {/* Logo */}
        <div className="relative w-8 h-8 flex-none">
          <img
            src={logo}
            alt="Data Settle Logo"
            className="absolute inset-0 w-full h-full object-contain"
          />
        </div>

        {/* Title */}
        <h1
          className="
            font-inter
            font-medium
            text-[24px]
            leading-[120%]
            text-[var(--text-color)]
          "
        >
          Data Settle - Keep It Simple
        </h1>
      </div>

      {/* Theme Toggle */}
      <button
        type="button"
        onClick={onToggleTheme}
        aria-pressed={theme === "dark"}
        className="relative inline-flex w-[140px] h-[52px] items-center justify-center rounded-full bg-[var(--surface-color)] border border-[var(--border-color)] shadow-sm overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--accent-color)] transition active:scale-[0.98]"
      >
        <span className="sr-only">Toggle theme</span>
        <div className="absolute inset-[4px] rounded-full overflow-hidden">
          <img
            src={toggleLight}
            alt="Light mode"
            className={`absolute inset-0 w-full h-full object-cover scale-[1.04] transition-opacity duration-300 ease-out ${
              theme === "light" ? "opacity-100" : "opacity-0"
            }`}
            draggable="false"
          />
          <img
            src={toggleDark}
            alt="Dark mode"
            className={`absolute inset-0 w-full h-full object-cover scale-[1.04] transition-opacity duration-300 ease-out ${
              theme === "dark" ? "opacity-100" : "opacity-0"
            }`}
            draggable="false"
          />
        </div>
      </button>
    </header>
  );
};

export default Header;
