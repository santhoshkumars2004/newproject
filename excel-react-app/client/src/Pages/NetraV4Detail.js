import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function NetraV4Detail() {
  return (
    <VariantDetailBase
      config={{
        title: "Netra V4",
        endpoint: "/api/specs/netra-v4",
        columnKey: "NETRA V4 ",
        currentKey: "netra-v4",
        currentRoute: "/netra-v4-detail"
      }}
    />
  );
}
