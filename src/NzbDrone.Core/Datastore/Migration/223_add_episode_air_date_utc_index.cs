using FluentMigrator;
using NzbDrone.Core.Datastore.Migration.Framework;

namespace NzbDrone.Core.Datastore.Migration
{
    [Migration(223)]
    public class add_episode_air_date_utc_index : NzbDroneMigrationBase
    {
        protected override void MainDbUpgrade()
        {
            // Matches the default sort of the scene list, which otherwise sorts the whole site for every page
            Create.Index("IX_Episodes_SeriesId_AirDateUtc")
                  .OnTable("Episodes")
                  .OnColumn("SeriesId").Ascending()
                  .OnColumn("AirDateUtc").Ascending();
        }
    }
}
