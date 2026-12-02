export const ErrorPaths = {
  401: "/error401",
  403: "/error403",
  404: "/error404",
  500: "/error500",
}

export const PublicPaths = ["/", ...Object.values(ErrorPaths)]
