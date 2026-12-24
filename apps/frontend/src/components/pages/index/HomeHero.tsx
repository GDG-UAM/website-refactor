"use client";

import * as React from "react";
import * as m from "#/paraglide/messages";
import { ChevronDownButton, PlainButton } from "#/components/Buttons";
import { ExternalLinkIcon } from "#/components/ExternalLinkIcon";
import ChristmasLights from "./ChristmasLights";
import HalloweenEyes from "./HalloweenEyes";
import PiDots from "./PiDots";
import Shawl from "./Shawl";
import { FLAG, FLAG_LINE, usePridePaint } from "./pride";
import type { Season } from "#/lib/season";
import {
    AfterTitle,
    ButtonStack,
    ColorUnderline,
    Container,
    Description,
    HeroRoot,
    LastWord,
    Lockup,
    MainTitle,
    PillDots,
    ScrollHint,
    Subtitle,
    TitleRibbon,
    TitleWord,
    TitleWrap
} from "./HomeHero.styles";

type HomeHeroProps = {
    joinHref?: string;
    aboutHref?: string;
    nextSectionId?: string;
    season?: Season | null;
};

// The dots and the line under the title, in shades of purple on Women's Day
const PURPLES = { "--google-blue": "#4a1a75", "--google-red": "#7b35ab", "--google-yellow": "#a463cf", "--google-green": "#c79be3" } as React.CSSProperties;

const AnimatedWord = ({ text, isGoogle = false }: { text: string; isGoogle?: boolean }) => (
    <TitleWord className={isGoogle ? "google" : ""}>
        {text.split("").map((ch, i) => (
            <span key={`${text}-${i}`} className={isGoogle ? "gletter" : `letter c${i % 4}`} data-i={i} style={{ "--i": i } as React.CSSProperties}>
                {ch}
            </span>
        ))}
    </TitleWord>
);

let hasAnimatedInThisSession = false;

export default function HomeHero({ joinHref = "https://gdguam.es/l/gdg-community", aboutHref = "/about", nextSectionId, season }: HomeHeroProps) {
    const accents = season === "womensDay" ? PURPLES : undefined;
    const title = React.useRef<HTMLSpanElement>(null);
    const [shouldAnimate] = React.useState(!hasAnimatedInThisSession);
    usePridePaint(title, { enabled: season === "pride", wave: shouldAnimate });

    React.useEffect(() => {
        if (shouldAnimate) {
            hasAnimatedInThisSession = true;
        }
    }, [shouldAnimate]);

    const scrollDown = () => {
        if (!nextSectionId) return;
        const el = document.getElementById(nextSectionId);
        if (el) {
            const root = document.documentElement;
            const cssVar = getComputedStyle(root).getPropertyValue("--navbar-height") || "68";
            const navbarHeight = parseFloat(cssVar) || 68;
            const targetY = el.getBoundingClientRect().top + window.scrollY - navbarHeight;
            window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
        }
    };

    const openLink = (url: string, newTab: boolean = true) => {
        window.open(url, newTab ? "_blank" : "_self");
    };

    return (
        <HeroRoot $suppressAnimation={!shouldAnimate} role="region" aria-label={m["metadata.title"]()}>
            {season === "christmas" && <ChristmasLights drop={shouldAnimate} />}
            {season === "sanIsidro" && <Shawl drop={shouldAnimate} />}
            <Container>
                <Lockup>
                    {season === "piDay" ? (
                        <PiDots fromDots={shouldAnimate} />
                    ) : season === "halloween" ? (
                        <HalloweenEyes fromDots={shouldAnimate} />
                    ) : (
                        <PillDots aria-hidden="true" style={accents}>
                            {(season === "pride" ? FLAG : Array.from<undefined>({ length: 4 })).map((background, i) => (
                                <span key={i} style={{ background }} />
                            ))}
                        </PillDots>
                    )}

                    <MainTitle>
                        <TitleWrap ref={title} data-pride={season === "pride" || undefined} data-no-ai-translate>
                            <AnimatedWord text="Google" isGoogle /> <AnimatedWord text="Developer" /> <AnimatedWord text="Group" /> <AnimatedWord text="on" />{" "}
                            <LastWord>
                                <AnimatedWord text="Campus" />
                                <TitleRibbon season={season} />
                            </LastWord>
                        </TitleWrap>
                    </MainTitle>

                    <Subtitle>{m["index.hero.university"]()}</Subtitle>

                    <ColorUnderline aria-hidden="true" style={season === "pride" ? { backgroundImage: FLAG_LINE } : accents} />

                    <AfterTitle>
                        <Description>{m["index.hero.description"]()}</Description>

                        <ButtonStack>
                            <PlainButton hasBorder slim onClick={() => openLink(joinHref, true)}>
                                <span>
                                    {m["index.hero.joinChapter"]()}
                                    <ExternalLinkIcon />
                                </span>
                            </PlainButton>
                            <PlainButton noBackground slim color="secondary" onClick={() => openLink(aboutHref, false)}>
                                {m["index.hero.learnMore"]()}
                            </PlainButton>
                        </ButtonStack>
                    </AfterTitle>
                </Lockup>
            </Container>

            {nextSectionId && (
                <ScrollHint>
                    <ChevronDownButton noBackground hasBorder={false} slim noHover onClick={scrollDown}>
                        {m["index.hero.scroll"]()}
                    </ChevronDownButton>
                </ScrollHint>
            )}
        </HeroRoot>
    );
}
