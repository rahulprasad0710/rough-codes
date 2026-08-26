"use client";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import LoadingScreen from "@/components/shared/loading-screen";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import useCompanyParams from "@/hooks/company/use-company-params";
import useGetClient from "@/hooks/parties/clients/use-get-client.hook";
import useGetProject from "@/hooks/projects/use-get-project.hook";
import { COMPANY_ROUTES } from "@/routes/company.routes";

const ProjectGeoFenceHeader = () => {
  const companyId = useCompanyParams();
  const { "client-id": clientId } = useParams<{ "client-id": string }>();
  const { "project-id": projectId } = useParams<{ "project-id": string }>();

  const clientQuery = useGetClient({
    clientId,
    companyId,
  });
  const projectQuery = useGetProject({
    projectId,
    companyId,
  });

  if (projectQuery.isLoading || clientQuery.isLoading) {
    return <LoadingScreen />;
  }

  if (!projectQuery.data) {
    toast.warning("Project not found");
    return null;
  }

  if (!clientQuery.data) {
    toast.warning("Client not found");
    return null;
  }

  const client = clientQuery?.data?.data;
  const project = projectQuery?.data?.data;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href={COMPANY_ROUTES.CLIENTS.INDEX(companyId)}>
            Clients
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink
            href={COMPANY_ROUTES.CLIENTS.DETAILS(companyId, clientId)}
          >
            {client?.name}
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator />

        <BreadcrumbItem>
          <BreadcrumbLink
            href={COMPANY_ROUTES.CLIENTS.PROJECTS.INDEX(companyId, clientId)}
          >
            Projects
          </BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator />

        <BreadcrumbItem>
          <BreadcrumbLink
            href={COMPANY_ROUTES.CLIENTS.PROJECTS.DETAILS(
              companyId,
              clientId,
              projectId,
            )}
          >
            {project?.name}
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />

        <BreadcrumbItem>
          <BreadcrumbPage>Geofence</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default ProjectGeoFenceHeader;
