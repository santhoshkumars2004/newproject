import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function NinjaDetail() {
  return (
    <VariantDetailBase
      config={{
        title: "Ninja",
        endpoint: "/api/specs/ninja",
        columnKey: "NINJA ",
        currentKey: "ninja",
        currentRoute: "/ninja-detail"
      }}
    />
  );
}
