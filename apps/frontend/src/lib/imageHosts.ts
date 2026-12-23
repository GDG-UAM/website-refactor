/** Hosts whose images our server downloads and resizes. Any other image still shows, loaded by the browser straight from its host. */
export const IMAGE_HOSTS = ["gdguam.es", "**.gdguam.es", "imgur.com", "i.imgur.com", "res.cloudinary.com", "**.googleusercontent.com"];

export const isOptimizable = (src: string): boolean => {
    if (src.startsWith("/") && !src.startsWith("//")) return true;
    try {
        const { protocol, hostname } = new URL(src);
        return protocol === "https:" && IMAGE_HOSTS.some((host) => (host.startsWith("**.") ? hostname.endsWith(host.slice(2)) : hostname === host));
    } catch {
        return false;
    }
};
