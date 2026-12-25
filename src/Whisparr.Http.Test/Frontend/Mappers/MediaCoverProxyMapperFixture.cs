using System;
using System.Collections.Generic;
using System.Net;
using System.Threading.Tasks;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Http;
using NzbDrone.Core.MediaCover;
using NzbDrone.Test.Common;
using Whisparr.Http.Frontend.Mappers;
using CommonHttpRequest = NzbDrone.Common.Http.HttpRequest;
using CommonHttpResponse = NzbDrone.Common.Http.HttpResponse;

namespace Whisparr.Http.Test.Frontend.Mappers
{
    [TestFixture]
    public class MediaCoverProxyMapperFixture : TestBase<MediaCoverProxyMapper>
    {
        private const string ResourceUrl = "/MediaCoverProxy/abc123/scene.jpg";

        [Test]
        public async Task should_return_image_with_content_type()
        {
            var data = new byte[] { 1, 2, 3 };

            Mocker.GetMock<IMediaCoverProxy>()
                .Setup(p => p.GetImage("abc123"))
                .ReturnsAsync(data);

            var result = await Subject.GetResponse(new DefaultHttpContext(), ResourceUrl);

            var file = result.Should().BeOfType<FileContentResult>().Subject;
            file.FileContents.Should().Equal(data);
            file.ContentType.Should().Be("image/jpeg");
        }

        [Test]
        public async Task should_return_not_found_when_image_no_longer_exists()
        {
            Mocker.GetMock<IMediaCoverProxy>()
                .Setup(p => p.GetImage("abc123"))
                .ReturnsAsync((byte[])null);

            var result = await Subject.GetResponse(new DefaultHttpContext(), ResourceUrl);

            result.Should().BeOfType<StatusCodeResult>().Which.StatusCode.Should().Be((int)HttpStatusCode.NotFound);
        }

        [Test]
        public async Task should_return_not_found_when_proxy_link_expired()
        {
            Mocker.GetMock<IMediaCoverProxy>()
                .Setup(p => p.GetImage("abc123"))
                .ThrowsAsync(new KeyNotFoundException("Url no longer in cache"));

            var result = await Subject.GetResponse(new DefaultHttpContext(), ResourceUrl);

            result.Should().BeOfType<StatusCodeResult>().Which.StatusCode.Should().Be((int)HttpStatusCode.NotFound);
        }

        [Test]
        public async Task should_return_bad_gateway_when_image_host_fails()
        {
            var request = new CommonHttpRequest("https://example.com/images/scene.jpg");
            var response = new CommonHttpResponse(request, new HttpHeader(), Array.Empty<byte>(), HttpStatusCode.InternalServerError);

            Mocker.GetMock<IMediaCoverProxy>()
                .Setup(p => p.GetImage("abc123"))
                .ThrowsAsync(new HttpException(request, response));

            var result = await Subject.GetResponse(new DefaultHttpContext(), ResourceUrl);

            result.Should().BeOfType<StatusCodeResult>().Which.StatusCode.Should().Be((int)HttpStatusCode.BadGateway);
        }
    }
}
