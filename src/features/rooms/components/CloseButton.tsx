import { FC } from "react";

export interface CloseButtonProps {
name: string;
}

export const CloseButton: FC<CloseButtonProps> = ({ name }) => {
    return <div>{name}</div>;
    };

    export default CloseButton;
