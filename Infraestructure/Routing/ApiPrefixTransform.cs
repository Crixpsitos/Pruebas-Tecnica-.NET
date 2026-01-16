namespace BackendPruebaTecnica.Infraestructure.Routing
{
    using Microsoft.AspNetCore.Routing;

    public class ApiPrefixTransform : IOutboundParameterTransformer
    {
        private readonly string _prefix;

        public ApiPrefixTransform(string prefix)
        {
            _prefix = prefix;
        }

        public string? TransformOutbound(object? value)
        {
            if (value == null)
            {
                return null;
            }

            return $"{_prefix}/{value.ToString()?.ToLowerInvariant()}";
        }
    }
}
