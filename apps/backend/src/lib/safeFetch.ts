import { lookup } from "node:dns/promises";
import { BlockList, isIPv6 } from "node:net";

const internal = new BlockList();
for (const [net, prefix] of [
    ["0.0.0.0", 8],
    ["10.0.0.0", 8],
    ["100.64.0.0", 10],
    ["127.0.0.0", 8],
    ["169.254.0.0", 16],
    ["172.16.0.0", 12],
    ["192.0.0.0", 24],
    ["192.168.0.0", 16],
    ["198.18.0.0", 15],
    ["224.0.0.0", 3]
] as const) {
    internal.addSubnet(net, prefix, "ipv4");
}

/** Whether an IP is anything other than a public internet address (loopback, Docker/private networks, cloud metadata…). */
export function isInternalAddress(address: string): boolean {
    const mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
    if (mapped) return isInternalAddress(mapped[1]);
    // Public IPv6 is 2000::/3
    if (isIPv6(address)) return !/^[23]/.test(address) || /^2002:/.test(address);
    return internal.check(address, "ipv4");
}

/**
 * fetch() for URLs that come from users: http(s) only, and never to our own network, redirects included.
 * ponytail: the name is resolved again by fetch, so a DNS record that changes in between gets through; pin the IP if this
 * ever returns more than page titles and image sizes.
 */
export async function safeFetch(url: string, init: RequestInit = {}, redirects = 3): Promise<Response> {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "https:" && protocol !== "http:") throw new Error(`Blocked protocol: ${protocol}`);

    const addresses = await lookup(hostname.replace(/^\[|\]$/g, ""), { all: true });
    if (addresses.length === 0 || addresses.some(({ address }) => isInternalAddress(address))) throw new Error(`Blocked address: ${hostname}`);

    const response = await fetch(url, { ...init, redirect: "manual" });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
        if (redirects === 0) throw new Error("Too many redirects");
        return safeFetch(new URL(location, url).href, init, redirects - 1);
    }
    return response;
}
