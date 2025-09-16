import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function RynoDetail() {
  return (
    <VariantDetailBase
      config={{
        title: "RYNO",
        endpoint: "/api/specs/ryno",
        columnKey: "RYNO ",
        currentKey: "ryno",
        currentRoute: "/ryno-detail"
      }}
    />
  );
}
