using System.Collections.Generic;
using System.IO;
using FizzWare.NBuilder;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Disk;
using NzbDrone.Core.Datastore;
using NzbDrone.Core.Extras.Files;
using NzbDrone.Core.Extras.Others;
using NzbDrone.Core.MediaFiles;
using NzbDrone.Core.MediaFiles.Events;
using NzbDrone.Core.Test.Framework;
using NzbDrone.Core.Tv;
using NzbDrone.Test.Common;

namespace NzbDrone.Core.Test.Extras.Others
{
    [TestFixture]
    public class OtherExtraFileServiceFixture : CoreTest<OtherExtraFileService>
    {
        [Test]
        public void should_delete_extras_when_series_was_already_deleted()
        {
            var series = Builder<Series>.CreateNew()
                                        .With(s => s.Path = @"C:\Test\TV\Series Title".AsOsAgnostic())
                                        .Build();

            var episodeFile = Builder<EpisodeFile>.CreateNew()
                                                  .With(f => f.SeriesId = series.Id)
                                                  .With(f => f.Series = series)
                                                  .Build();

            var extraPath = Path.Combine(series.Path, "scene.txt");

            Mocker.GetMock<ISeriesService>()
                  .Setup(s => s.GetSeries(series.Id))
                  .Throws(new ModelNotFoundException(typeof(Series), series.Id));

            Mocker.GetMock<IExtraFileRepository<OtherExtraFile>>()
                  .Setup(s => s.GetFilesByEpisodeFile(episodeFile.Id))
                  .Returns(new List<OtherExtraFile> { new OtherExtraFile { RelativePath = "scene.txt" } });

            Mocker.GetMock<IDiskProvider>()
                  .Setup(s => s.GetParentFolder(It.IsAny<string>()))
                  .Returns<string>(path => Path.GetDirectoryName(path));

            Mocker.GetMock<IDiskProvider>()
                  .Setup(s => s.FileExists(extraPath))
                  .Returns(true);

            Subject.Handle(new EpisodeFileDeletedEvent(episodeFile, DeleteMediaFileReason.Manual));

            Mocker.GetMock<IRecycleBinProvider>().Verify(v => v.DeleteFile(extraPath, It.IsAny<string>()), Times.Once());
            Mocker.GetMock<IExtraFileRepository<OtherExtraFile>>().Verify(v => v.DeleteForEpisodeFile(episodeFile.Id), Times.Once());
        }
    }
}
