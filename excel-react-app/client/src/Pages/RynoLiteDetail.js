import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function RynoLiteDetail() {
  return (
    <VariantDetailBase
      config={{
        title: "RYNO Lite",
        endpoint: "/api/specs/ryno-lite",
        columnKey: "RYNO Lite",
        currentKey: "ryno-lite",
        currentRoute: "/ryno-lite-detail"
      }}
    />
  );
}
