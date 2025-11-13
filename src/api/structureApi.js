// Modelos relacionados: Year, Semester, Career, Course, Section, Group, GroupMember
// Cargar estructura académica y grupos.

import apiClient from './apiClient';

// Año
export const getYears = async () => {
  const response = await apiClient.get('years/');
  return response.data;
};

export const getYear = async (id) => {
  const response = await apiClient.get(`years/${id}/`);
  return response.data;
};

// Semestre
export const getSemesters = async (yearId = null) => {
  const url = yearId ? `years/${yearId}/semesters/` : 'semesters/';
  const response = await apiClient.get(url);
  return response.data;
};

export const getSemester = async (id) => {
  const response = await apiClient.get(`semesters/${id}/`);
  return response.data;
};

// Carreras
export const getCareers = async (semesterId = null) => {
  const url = semesterId ? `semesters/${semesterId}/careers/` : 'careers/';
  const response = await apiClient.get(url);
  return response.data;
};

export const getCareer = async (id) => {
  const response = await apiClient.get(`careers/${id}/`);
  return response.data;
};

// Asignaturas / Ramos
export const getCourses = async (careerId = null) => {
  const url = careerId ? `careers/${careerId}/courses/` : 'courses/';
  const response = await apiClient.get(url);
  return response.data;
};

export const getCourse = async (id) => {
  const response = await apiClient.get(`courses/${id}/`);
  return response.data;
};

// Secciones
export const getSections = async (courseId = null) => {
  const url = courseId ? `courses/${courseId}/sections/` : 'sections/';
  const response = await apiClient.get(url);
  return response.data;
};

export const getSection = async (id) => {
  const response = await apiClient.get(`sections/${id}/`);
  return response.data;
};

// Grupos
export const getGroups = async (sectionId = null) => {
  const url = sectionId ? `sections/${sectionId}/groups/` : 'groups/';
  const response = await apiClient.get(url);
  return response.data;
};

export const getGroup = async (id) => {
  const response = await apiClient.get(`groups/${id}/`);
  return response.data;
};

// Miembros de grupo
export const getGroupMembers = async (groupId = null) => {
  const url = groupId ? `groups/${groupId}/members/` : 'group-members/';
  const response = await apiClient.get(url);
  return response.data;
};

export const getGroupMember = async (id) => {
  const response = await apiClient.get(`group-members/${id}/`);
  return response.data;
};
