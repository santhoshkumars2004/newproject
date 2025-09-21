import React from "react";
import VariantDetailBase from "./VariantDetailBase";

export default function Q4iDetail() {
  return (
    <VariantDetailBase
      config={{
        title: "Q4i",
        endpoint: "/api/specs/q4i",
        columnKey: "Q4i ",
        currentKey: "q4i",
        currentRoute: "/q4i-detail"
      }}
    />
  );
}
