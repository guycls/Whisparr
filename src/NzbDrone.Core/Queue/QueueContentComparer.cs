using System.Collections.Generic;
using System.Linq;
using NzbDrone.Core.Download.TrackedDownloads;

namespace NzbDrone.Core.Queue
{
    /// <summary>
    /// Compares everything the queue shows, except for the estimated completion time.
    /// That is calculated from the current time, so it always differs.
    /// </summary>
    public class QueueContentComparer : IEqualityComparer<Queue>
    {
        public static readonly QueueContentComparer Instance = new ();

        public bool Equals(Queue x, Queue y)
        {
            if (ReferenceEquals(x, y))
            {
                return true;
            }

            if (x == null || y == null)
            {
                return false;
            }

            return x.Id == y.Id &&
                   x.Title == y.Title &&
                   x.Size == y.Size &&
                   x.Sizeleft == y.Sizeleft &&
                   x.Timeleft == y.Timeleft &&
                   x.Status == y.Status &&
                   x.TrackedDownloadStatus == y.TrackedDownloadStatus &&
                   x.TrackedDownloadState == y.TrackedDownloadState &&
                   x.ErrorMessage == y.ErrorMessage &&
                   x.Added == y.Added &&
                   x.Protocol == y.Protocol &&
                   x.DownloadClient == y.DownloadClient &&
                   x.DownloadClientHasPostImportCategory == y.DownloadClientHasPostImportCategory &&
                   x.Indexer == y.Indexer &&
                   x.OutputPath == y.OutputPath &&
                   x.Series?.Id == y.Series?.Id &&
                   x.Series?.Title == y.Series?.Title &&
                   x.Episode?.Title == y.Episode?.Title &&
                   x.Episode?.HasFile == y.Episode?.HasFile &&
                   Equals(x.Quality, y.Quality) &&
                   HasSameItems(x.Languages, y.Languages) &&
                   HasSameItems(x.RemoteEpisode?.CustomFormats, y.RemoteEpisode?.CustomFormats) &&
                   HasSameMessages(x.StatusMessages, y.StatusMessages);
        }

        public int GetHashCode(Queue obj)
        {
            return obj.Id;
        }

        private static bool HasSameItems<T>(List<T> first, List<T> second)
        {
            return (first ?? new List<T>()).SequenceEqual(second ?? new List<T>());
        }

        private static bool HasSameMessages(List<TrackedDownloadStatusMessage> first, List<TrackedDownloadStatusMessage> second)
        {
            if (first.Count != second.Count)
            {
                return false;
            }

            return first.Zip(second, (a, b) => a.Title == b.Title && HasSameItems(a.Messages, b.Messages)).All(same => same);
        }
    }
}
