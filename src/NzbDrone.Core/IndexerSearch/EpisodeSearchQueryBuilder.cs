using System.Linq;
using System.Text.RegularExpressions;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.MediaFiles;

namespace NzbDrone.Core.IndexerSearch
{
    public static class EpisodeSearchQueryBuilder
    {
        private static readonly Regex TrailingQualityRegex = new Regex(
            @"[\s\-:._]+(?:4k|2160p|1080p|720p|480p|360p|540p|576p|1440p|fhd|hd|uhd|sd)[\s\-:]*$",
            RegexOptions.IgnoreCase | RegexOptions.Compiled);

        // Titles can end in words that are also extensions (TS, Ty, Viv), so without a dot only the common formats are removed
        private static readonly Regex TrailingExtensionRegex = new Regex(
            $@"(?:\.(?:{string.Join("|", MediaFileExtensions.Extensions.Select(e => Regex.Escape(e.TrimStart('.'))))})|[\s\-:._]+(?:mp4|mkv|avi|wmv|mov|m4v|webm|mpg|mpeg|flv))[\s\-:]*$",
            RegexOptions.IgnoreCase | RegexOptions.Compiled);

        public static string CleanSceneTitleForSearch(string title)
        {
            if (title.IsNullOrWhiteSpace())
            {
                return title ?? string.Empty;
            }

            var result = title.Trim();
            var changed = true;

            while (changed)
            {
                changed = false;

                var extensionMatch = TrailingExtensionRegex.Match(result);
                if (extensionMatch.Success)
                {
                    result = result.Substring(0, extensionMatch.Index).TrimEnd();
                    changed = true;
                }

                var qualityMatch = TrailingQualityRegex.Match(result);
                if (qualityMatch.Success)
                {
                    result = result.Substring(0, qualityMatch.Index).TrimEnd();
                    changed = true;
                }
            }

            return result.TrimEnd('-', ':', ' ').Trim();
        }

        public static string NormalizeForIndexer(string userQuery)
        {
            return userQuery?.Trim() ?? string.Empty;
        }
    }
}
