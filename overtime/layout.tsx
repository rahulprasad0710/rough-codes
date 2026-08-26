import type { Metadata } from "next";
import type { FC, PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: {
    default: "Overtime",
    template: "%s | Overtime | Velorona",
  },
};

const TimeOffLayout: FC<
  PropsWithChildren & {
    params: Promise<{ "company-id": string }>;
  }
> = async ({ children, params }) => {
  return <div>{children}</div>;
};

export default TimeOffLayout;
