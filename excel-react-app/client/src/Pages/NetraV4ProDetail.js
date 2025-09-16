import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function NetraV4ProDetail() {
  return (
    <VariantDetailBase
      config={{
        title: "Netra V4 PRO",
        endpoint: "/api/specs/netra-v4-pro",
        columnKey: "NETRA V4 PRO",
        currentKey: "netra-v4-pro",
        currentRoute: "/netra-v4-pro-detail"
      }}
    />
  );
}


