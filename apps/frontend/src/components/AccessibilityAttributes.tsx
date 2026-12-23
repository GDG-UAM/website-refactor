"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import * as m from "#/paraglide/messages";
import { useSettings } from "#/providers/SettingsProvider";
import { useSession } from "#/providers/SessionProvider";
import { AccessibilityButton } from "#/components/Buttons";
import Modal from "#/components/Modal";
import AccesibilitySection from "#/components/pages/settings/sections/AccesibilitySection";
import type { UserSettings } from "#/providers/SettingsProvider";
import { FABContainer } from "./AccessibilityAttributes.styles";

type Prefs = UserSettings["accessibility"];

const STORAGE_KEY = "accessibilityPrefs";
const DEFAULTS: Prefs = { highContrast: false, reducedMotion: false, dyslexicFont: false, daltonismMode: "none" };

// Preferences saved in this browser: the ones of visitors who aren't signed in, or a copy of the account's
let saved: Prefs | undefined;
const listeners = new Set<() => void>();

function getSavedPrefs(): Prefs {
    if (!saved) {
        try {
            saved = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") } as Prefs;
        } catch {
            saved = DEFAULTS;
        }
    }
    return saved;
}

function savePrefs(prefs: Prefs) {
    saved = prefs;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
        // Storage blocked: they last until the page is closed
    }
    listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const useSavedPrefs = () => useSyncExternalStore(subscribe, getSavedPrefs, () => DEFAULTS);

function applyPrefs({ highContrast, reducedMotion, dyslexicFont, daltonismMode }: Prefs) {
    const doc = document.documentElement;
    doc.toggleAttribute("data-contrast", highContrast);
    doc.toggleAttribute("data-reduce-motion", reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    doc.toggleAttribute("data-dyslexic-font", dyslexicFont);
    for (const mode of ["deuteranopia", "protanopia", "tritanopia"]) doc.toggleAttribute(`data-${mode}`, daltonismMode === mode);
}

/**
 * Applies the accessibility settings as data attributes on the document element, and shows the button to change them to
 * visitors who aren't signed in (desktop only, on mobile it's in the menu).
 */
export function AccessibilityAttributes() {
    const { settings } = useSettings();
    const { data: session } = useSession();
    const isLoggedIn = !!session?.user;
    const prefs = useSavedPrefs();
    const [modalOpen, setModalOpen] = useState(false);

    // Copy of the account's settings, so that the script below has them on the next visit
    useEffect(() => {
        if (isLoggedIn) savePrefs(settings.accessibility);
    }, [isLoggedIn, settings.accessibility]);

    // Not `prefs` directly: in the first render it still has the defaults, and applying them would undo what the script did
    useEffect(() => applyPrefs(getSavedPrefs()), [prefs]);

    if (isLoggedIn) return null;

    return (
        <>
            <FABContainer>
                <AccessibilityButton
                    onClick={() => setModalOpen(true)}
                    ariaLabel={m["buttons.accessibility"]()}
                    noBackground={false}
                    iconSize={24}
                    style={modalOpen ? { marginRight: "10.2px" } : undefined}
                />
            </FABContainer>
            <AccessibilityModal modalOpen={modalOpen} setModalOpen={setModalOpen} />
        </>
    );
}

export function AccessibilityModal({ modalOpen, setModalOpen }: { modalOpen: boolean; setModalOpen: (open: boolean) => void }) {
    const prefs = useSavedPrefs();

    return (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={m["buttons.accessibility"]()} width="sm">
            <AccesibilitySection value={prefs} onChange={(changes) => savePrefs({ ...prefs, ...changes })} />
        </Modal>
    );
}
