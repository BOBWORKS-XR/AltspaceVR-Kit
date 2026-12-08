using System;
using UnityEngine;

namespace AltspaceVRKit.SceneColliders
{
    // how far along the ground each spot of an area lies from the nearest spot a player walks to, so scenery past reach can go bare
    public sealed class WalkableReach
    {
        const float Cell = 0.5f;
        readonly Vector2 origin;
        readonly float[,] distances;

        public WalkableReach(Bounds area, Func<Vector3, bool> walkable)
        {
            origin = new Vector2(area.min.x, area.min.z);
            var width = Mathf.CeilToInt(area.size.x / Cell) + 1;
            var depth = Mathf.CeilToInt(area.size.z / Cell) + 1;
            distances = new float[width, depth];
            for (var x = 0; x < width; x++)
                for (var z = 0; z < depth; z++)
                    distances[x, z] = walkable(new Vector3(origin.x + x * Cell, area.center.y, origin.y + z * Cell)) ? 0f : float.PositiveInfinity;
            Sweep(width, depth);
        }

        // an eight-neighbour distance transform, rows outside and cells inside so each pass reads only cells it has set already
        void Sweep(int width, int depth)
        {
            var diagonal = Cell * Mathf.Sqrt(2f);
            for (var z = 0; z < depth; z++)
                for (var x = 0; x < width; x++)
                {
                    Relax(x, z, x - 1, z, Cell);
                    Relax(x, z, x, z - 1, Cell);
                    Relax(x, z, x - 1, z - 1, diagonal);
                    Relax(x, z, x + 1, z - 1, diagonal);
                }
            for (var z = depth - 1; z >= 0; z--)
                for (var x = width - 1; x >= 0; x--)
                {
                    Relax(x, z, x + 1, z, Cell);
                    Relax(x, z, x, z + 1, Cell);
                    Relax(x, z, x + 1, z + 1, diagonal);
                    Relax(x, z, x - 1, z + 1, diagonal);
                }
        }

        void Relax(int x, int z, int fromX, int fromZ, float step)
        {
            if (fromX < 0 || fromZ < 0 || fromX >= distances.GetLength(0) || fromZ >= distances.GetLength(1)) return;
            distances[x, z] = Mathf.Min(distances[x, z], distances[fromX, fromZ] + step);
        }

        // the nearest walkable spot's distance from anywhere under `bounds`, seen from above
        public float From(Bounds bounds)
        {
            var low = Vector2Int.FloorToInt((new Vector2(bounds.min.x, bounds.min.z) - origin) / Cell);
            var high = Vector2Int.CeilToInt((new Vector2(bounds.max.x, bounds.max.z) - origin) / Cell);
            var nearest = float.PositiveInfinity;
            for (var x = Mathf.Max(low.x, 0); x <= Mathf.Min(high.x, distances.GetLength(0) - 1); x++)
                for (var z = Mathf.Max(low.y, 0); z <= Mathf.Min(high.y, distances.GetLength(1) - 1); z++)
                    nearest = Mathf.Min(nearest, distances[x, z]);
            return nearest;
        }
    }
}
