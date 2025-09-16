import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function NetraV3PlusDetail() {
  return (
    <VariantDetailBase
      config={{
        title: "Netra V3+",
        endpoint: "/api/specs/netra-v3plus",
        columnKey: "Netra V3+",
        currentKey: "netra-v3plus",
        currentRoute: "/netra-v3plus-detail"
      }}
    />
  );
}
