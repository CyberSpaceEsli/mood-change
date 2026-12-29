import { router, usePathname } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import BookmarkSvg from "../../assets/icons/bookmark.svg";
import FeedbackSvg from "../../assets/icons/feedback.svg";
import HomeSvg from "../../assets/icons/home.svg";
import WindSvg from "../../assets/icons/wind.svg";

import { AppText } from "@/components/AppText";
import { colors, spacing } from "@/constants/theme";

const items = [
  { label: "Home", Icon: HomeSvg, href: "/" },
  { label: "Feedback", Icon: FeedbackSvg, href: "/feedback" },
  { label: "Content", Icon: BookmarkSvg, href: "/content" },
  { label: "Calm", Icon: WindSvg, href: "/calm" },
] as const;

export function TabBar() {
  const pathname = usePathname(); // the active item follows the current screen

  return (
    <View style={styles.bar}>
      {items.map(({ label, Icon, href }) => {
        const isFeedbackCard = href === '/feedback' && pathname.startsWith('/feedback/'); // writing a new card
        const isActive = pathname === href || isFeedbackCard || (href === '/content' && pathname === '/talk'); // the talk screen belongs to Content
        return (
          <Pressable
            key={label}
            onPress={() => {
              if (isFeedbackCard) router.dismissTo(href); // back to the list below it
              else if (pathname !== href) router.replace(href); // do not restart the screen that is already open
            }}
            style={styles.slot}
          >
            <View style={[styles.item, isActive && styles.itemActive]}>
              <Icon
                width={20}
                height={20}
                color={isActive ? colors.forestIcon : colors.ink600}
                fill={isActive ? colors.forestIcon : "none"}
              />
              <AppText
                numberOfLines={1}
                maxFontSizeMultiplier={1.2} // the bar keeps its size, like the tab bar of iOS itself
                variant={isActive ? "linkActive" : "link"}
                style={{ color: isActive ? colors.ink900 : colors.ink600 }}
              >
                {label}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute", // floats above the screen content
    bottom: 22,
    left: spacing.screen,
    right: spacing.screen,
    flexDirection: "row",
    paddingVertical: 6,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline, // subtle off-grey edge against the background
  },
  slot: {
    flex: 1, // 4 equal slots, so item positions never change with the active tab
    alignItems: "center",
  },
  item: {
    width: 86, // same box size for active and inactive
    maxWidth: "100%", // never wider than its slot on a small phone
    alignItems: "center", // icon centered above its text
    justifyContent: "center", // icon + text centered vertically in the box
    gap: 4,
    height: 54,
    paddingHorizontal: 4, // room for the longest label at a larger text size
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "transparent", // same height as the active box
  },
  itemActive: {
    backgroundColor: colors.mint,
    borderColor: colors.whiteOutline,
  },
});
