/**
 * DSA URL Parser — Extracts problem info from LeetCode and GFG URLs
 */

interface ParsedProblem {
  platform: "leetcode" | "gfg";
  title: string;
  problemNumber?: string;
  problemLink: string;
}

export function parseDSAUrl(url: string): ParsedProblem | null {
  const trimmedUrl = url.trim();

  // LeetCode: https://leetcode.com/problems/two-sum/
  const leetcodeMatch = trimmedUrl.match(/leetcode\.com\/problems\/([\w-]+)/i);
  if (leetcodeMatch) {
    const slug = leetcodeMatch[1];
    const title = slug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    // Try extracting problem number from URL if present
    const numMatch = trimmedUrl.match(/\/(\d+)\//);

    return {
      platform: "leetcode",
      title,
      problemNumber: numMatch?.[1],
      problemLink: trimmedUrl,
    };
  }

  // GFG: https://www.geeksforgeeks.org/problems/two-sum/
  // or: https://practice.geeksforgeeks.org/problems/two-sum/
  const gfgMatch = trimmedUrl.match(/geeksforgeeks\.org\/problems\/([\w-]+)/i);
  if (gfgMatch) {
    const slug = gfgMatch[1];
    const title = slug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    return {
      platform: "gfg",
      title,
      problemLink: trimmedUrl,
    };
  }

  return null;
}
