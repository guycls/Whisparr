using Moq;
using NUnit.Framework;
using NzbDrone.Core.Datastore;
using NzbDrone.Core.Datastore.Events;
using NzbDrone.Core.Tv;
using NzbDrone.SignalR;
using Whisparr.Api.V3.Series;
using Whisparr.Http.REST;

namespace NzbDrone.Api.Test.v3.Rest
{
    [TestFixture]
    public class RestControllerWithSignalRFixture
    {
        [Test]
        public void should_ignore_update_when_model_no_longer_exists()
        {
            var broadcaster = new Mock<IBroadcastSignalRMessage>();
            broadcaster.SetupGet(s => s.IsConnected).Returns(true);

            var controller = new MissingModelController(broadcaster.Object);

            Assert.DoesNotThrow(() => controller.Handle(new ModelEvent<Series>(new Series { Id = 45 }, ModelAction.Updated)));
        }

        private class MissingModelController : RestControllerWithSignalR<SeriesResource, Series>
        {
            public MissingModelController(IBroadcastSignalRMessage signalRBroadcaster)
                : base(signalRBroadcaster)
            {
            }

            protected override SeriesResource GetResourceById(int id)
            {
                throw new ModelNotFoundException(typeof(Series), id);
            }
        }
    }
}
