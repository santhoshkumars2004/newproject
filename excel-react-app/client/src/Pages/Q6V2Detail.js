import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function Q6V2Detail() {
  return (
    <VariantDetailBase
      config={{
        title: "Q6 V2",
        endpoint: "/api/specs/q6v2",
        columnKey: "Q6V2",
        currentKey: "q6v2",
        currentRoute: "/q6v2-detail"
      }}
    />
  );
}
