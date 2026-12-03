"use client";

import type { ReactNode } from "react";
import type { Item } from "@/lib/content";
import { findNoun, nounPresentation, type NounPresentation } from "@/lib/noun-presentation";
import { ArticleDot } from "./profession-matching";

export function NounPrefix({ noun }: { noun: NounPresentation | null }) {
  return noun ? <span className="noun-prefix" lang="de"><ArticleDot article={noun.color} />{noun.article}</span> : null;
}

export function NounText({ text, item, items = [], renderLabel }: { text: string; item?: Item; items?: readonly Item[]; renderLabel?: (label: string) => ReactNode }) {
  const noun = item ? nounPresentation(item) : findNoun(text, items);
  return noun ? <span className="noun-text" lang="de"><ArticleDot article={noun.color} />{renderLabel ? renderLabel(noun.label) : noun.label}</span> : <>{text}</>;
}
