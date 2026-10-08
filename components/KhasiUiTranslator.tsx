"use client";

import { useEffect } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { khasiPatterns, khasiUi } from "@/lib/i18n/khasi-ui";

const ATTRIBUTE_NAMES = ["placeholder", "aria-label", "title", "alt"];

function translateValue(value: string) {
  const trimmed = value.trim();
  const direct = khasiUi[trimmed];
  if (direct) return value.replace(trimmed, direct);
  for (const [pattern, replacement] of khasiPatterns) {
    if (pattern.test(trimmed)) return value.replace(trimmed, trimmed.replace(pattern, replacement));
  }
  return value;
}

export default function KhasiUiTranslator() {
  const { language } = useLocale();

  useEffect(() => {
    const originalText = new WeakMap<Text, string>();
    const originalAttributes = new WeakMap<Element, Map<string, string>>();
    let translating = false;

    const translateTextNode = (node: Text) => {
      const parent = node.parentElement;
      if (!parent || ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT"].includes(parent.tagName)) return;
      if (!originalText.has(node)) originalText.set(node, node.nodeValue ?? "");
      const original = originalText.get(node) ?? "";
      const translated = language === "khasi" ? translateValue(original) : original;
      if (node.nodeValue !== translated) node.nodeValue = translated;
    };

    const translateElementAttributes = (element: Element) => {
      let attrs = originalAttributes.get(element);
      if (!attrs) {
        attrs = new Map();
        originalAttributes.set(element, attrs);
      }
      for (const name of ATTRIBUTE_NAMES) {
        const currentValue = element.getAttribute(name);
        if (currentValue == null) continue;
        if (!attrs.has(name)) attrs.set(name, currentValue);
        const original = attrs.get(name) ?? currentValue;
        const next = language === "khasi" ? translateValue(original) : original;
        if (currentValue !== next) element.setAttribute(name, next);
      }
    };

    const translateNode = (root: Node) => {
      if (translating) return;
      translating = true;
      try {
        if (root.nodeType === Node.TEXT_NODE) {
          translateTextNode(root as Text);
          return;
        }

        const elementRoot = root instanceof Element ? root : document.body;
        const walker = document.createTreeWalker(elementRoot, NodeFilter.SHOW_TEXT);
        let current: Node | null = walker.nextNode();
        while (current) {
          translateTextNode(current as Text);
          current = walker.nextNode();
        }

        const elements = [elementRoot, ...Array.from(elementRoot.querySelectorAll("*"))];
        for (const element of elements) translateElementAttributes(element);
      } finally {
        translating = false;
      }
    };

    translateNode(document.body);

    const observer = new MutationObserver((mutations) => {
      if (translating) return;
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) translateNode(node);
          });
        } else if (mutation.type === "attributes" && mutation.target instanceof Element) {
          translateNode(mutation.target);
        } else if (mutation.type === "characterData" && mutation.target instanceof Text) {
          translateNode(mutation.target.parentElement ?? document.body);
        }
      }
    });

    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTE_NAMES });
    return () => observer.disconnect();
  }, [language]);

  return null;
}
