export type ThemeSwatch = {
  readonly main: string;
  readonly light: string;
  readonly dark: string;
  readonly contrastText: string;
};

export type MuiInspiredTheme = {
  readonly palette: {
    readonly primary: ThemeSwatch;
    readonly secondary: ThemeSwatch;
    readonly success: ThemeSwatch;
    readonly warning: ThemeSwatch;
    readonly error: ThemeSwatch;
    readonly surface: {
      readonly body: string;
      readonly paper: string;
      readonly subtle: string;
      readonly border: string;
      readonly overlay: string;
    };
    readonly text: {
      readonly primary: string;
      readonly secondary: string;
      readonly disabled: string;
    };
  };
  readonly shape: {
    readonly radius: {
      readonly xs: string;
      readonly sm: string;
      readonly md: string;
      readonly lg: string;
      readonly pill: string;
    };
  };
  readonly shadow: {
    readonly sm: string;
    readonly md: string;
    readonly lg: string;
  };
  readonly typography: {
    readonly fontFamily: string;
    readonly sizes: {
      readonly body: string;
      readonly label: string;
      readonly title: string;
      readonly display: string;
    };
  };
  readonly spacing: {
    readonly unit: number;
  };
};

export const muiInspiredTheme: MuiInspiredTheme = {
  palette: {
    primary: {
      main: "#1976d2",
      light: "#42a5f5",
      dark: "#1565c0",
      contrastText: "#ffffff"
    },
    secondary: {
      main: "#9c27b0",
      light: "#ba68c8",
      dark: "#7b1fa2",
      contrastText: "#ffffff"
    },
    success: {
      main: "#2e7d32",
      light: "#4caf50",
      dark: "#1b5e20",
      contrastText: "#ffffff"
    },
    warning: {
      main: "#ed6c02",
      light: "#ff9800",
      dark: "#e65100",
      contrastText: "#111827"
    },
    error: {
      main: "#d32f2f",
      light: "#ef5350",
      dark: "#c62828",
      contrastText: "#ffffff"
    },
    surface: {
      body: "#f4f7fb",
      paper: "#ffffff",
      subtle: "#eef3f8",
      border: "#d8e2f0",
      overlay: "rgba(15, 23, 42, 0.48)"
    },
    text: {
      primary: "#132238",
      secondary: "#496079",
      disabled: "#8493a6"
    }
  },
  shape: {
    radius: {
      xs: "0.5rem",
      sm: "0.75rem",
      md: "1rem",
      lg: "1.5rem",
      pill: "999px"
    }
  },
  shadow: {
    sm: "0 10px 30px rgba(25, 118, 210, 0.08)",
    md: "0 20px 45px rgba(25, 118, 210, 0.14)",
    lg: "0 35px 60px rgba(17, 24, 39, 0.16)"
  },
  typography: {
    fontFamily: "\"Roboto Flex\", \"Roboto\", \"Helvetica\", \"Arial\", sans-serif",
    sizes: {
      body: "0.95rem",
      label: "0.8125rem",
      title: "1.2rem",
      display: "2.6rem"
    }
  },
  spacing: {
    unit: 8
  }
};

export const componentRegistrySeed = [
  "Button",
  "Checkbox",
  "Switch",
  "Popover",
  "SurfaceCard"
] as const;

