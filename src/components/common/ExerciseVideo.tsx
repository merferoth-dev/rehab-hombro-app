import { motion } from "framer-motion";

type Props = {
    src: string;
};

export default function ExerciseVideo({ src }: Props) {
    return (
        <motion.video
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="w-full rounded-2xl shadow-xl"
        >
            <source src={src} type="video/mp4" />
        </motion.video>
    );
}