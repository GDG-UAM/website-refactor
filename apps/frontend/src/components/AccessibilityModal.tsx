"use client";

import * as m from "#/paraglide/messages";
import Modal from "#/components/Modal";
import AccesibilitySection from "#/components/pages/settings/sections/AccesibilitySection";
import { savePrefs, useSavedPrefs } from "#/components/AccessibilityAttributes";

export default function AccessibilityModal({ onClose }: { onClose: () => void }) {
    const prefs = useSavedPrefs();

    return (
        <Modal isOpen onClose={onClose} title={m["buttons.accessibility"]()} width="sm">
            <AccesibilitySection value={prefs} onChange={(changes) => savePrefs({ ...prefs, ...changes })} />
        </Modal>
    );
}
