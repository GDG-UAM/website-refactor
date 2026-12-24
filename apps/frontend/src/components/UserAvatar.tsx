import { Avatar } from "@mui/material";

type Props = { user: { name?: string | null; image?: string | null }; size: number };

/** A user's photo, or the initial of their name if they have none or it can't be loaded. */
export default function UserAvatar({ user, size }: Props) {
    return (
        <Avatar
            src={user.image || undefined}
            alt={user.name || ""}
            sx={{ width: size, height: size, fontSize: size * 0.47, fontWeight: 600, bgcolor: "var(--google-blue)", color: "var(--color-white)" }}
        >
            {user.name?.trim().charAt(0).toUpperCase()}
        </Avatar>
    );
}
