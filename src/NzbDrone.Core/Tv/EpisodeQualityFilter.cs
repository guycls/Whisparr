using System;
using System.Collections.Generic;
using System.Linq;
using NzbDrone.Core.Qualities;

namespace NzbDrone.Core.Tv
{
    public static class EpisodeQualityFilter
    {
        public const int MinTierIndex = 0;
        public const int MaxTierIndex = 6;

        private const int UnknownTierIndex = 0;
        private const int VrTierIndex = 6;

        private static readonly Dictionary<int, int> TierByResolution = new Dictionary<int, int>
        {
            { 480, 1 },
            { 576, 2 },
            { 720, 3 },
            { 1080, 4 },
            { 2160, 5 }
        };

        private static readonly ILookup<int, int> QualityIdsByTier = Quality.All.ToLookup(GetTierIndex, q => q.Id);

        public static bool IsFullRange(int minIndex, int maxIndex)
        {
            return minIndex <= MinTierIndex && maxIndex >= MaxTierIndex;
        }

        public static string BuildWhereClause(int minIndex, int maxIndex)
        {
            if (IsFullRange(minIndex, maxIndex))
            {
                return null;
            }

            minIndex = Math.Max(minIndex, MinTierIndex);
            maxIndex = Math.Min(maxIndex, MaxTierIndex);

            var clauses = new List<string>();

            if (minIndex == UnknownTierIndex)
            {
                clauses.Add("\"Episodes\".\"EpisodeFileId\" = 0");
            }

            for (var tierIndex = minIndex; tierIndex <= maxIndex; tierIndex++)
            {
                // Only the ID of a quality is stored in the database
                clauses.AddRange(QualityIdsByTier[tierIndex].Select(id => $"\"EpisodeFiles\".\"Quality\" LIKE '%_quality_: {id},%'"));
            }

            return clauses.Any() ? $"({string.Join(" OR ", clauses)})" : "1 = 0";
        }

        private static int GetTierIndex(Quality quality)
        {
            if (quality.Source == QualitySource.VR)
            {
                return VrTierIndex;
            }

            return TierByResolution.TryGetValue(quality.Resolution, out var tierIndex) ? tierIndex : UnknownTierIndex;
        }
    }
}
